"""Transcribe local audio or video to a new UTF-8 SRT with faster-whisper."""

import argparse
from pathlib import Path
import sys


CANTONESE_STYLE = (
    "廣東話口語逐字稿：你食咗飯未呀？我啱啱落咗樓，個袋仲喺張枱度。"
    "唔使急，陣間我返嚟攞。"
)


def srt_time(seconds):
    milliseconds = max(0, round(seconds * 1000))
    seconds, milliseconds = divmod(milliseconds, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milliseconds:03d}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("media", type=Path, help="An accessible local audio or video file.")
    parser.add_argument("output", type=Path, help="A new .srt file.")
    parser.add_argument("--model", type=Path, required=True, help="Local faster-whisper CTranslate2 model folder.")
    parser.add_argument("--packages", type=Path, help="Local Python packages folder, if needed.")
    parser.add_argument("--language", help="A language code supported by the model. Default: auto.")
    args = parser.parse_args()

    if not args.media.is_file():
        parser.error(f"找不到音视频：{args.media}")
    if args.output.suffix.lower() != ".srt" or args.output.exists():
        parser.error("输出路径应指向一个尚不存在的 .srt 文件。")
    if not (args.model / "model.bin").is_file():
        parser.error(f"找不到本地 faster-whisper 模型：{args.model}")
    if args.packages:
        if not args.packages.is_dir():
            parser.error(f"找不到本地依赖目录：{args.packages}")
        sys.path.insert(0, str(args.packages.resolve()))

    try:
        from faster_whisper import WhisperModel

        model = WhisperModel(str(args.model.resolve()), device="cpu", compute_type="int8", local_files_only=True)
        if args.language and args.language not in model.supported_languages:
            parser.error(f"该模型不支持显式语言代码 {args.language}，可使用自动检测。")
        segments, info = model.transcribe(
            str(args.media.resolve()),
            language=args.language,
            vad_filter=True,
            initial_prompt=CANTONESE_STYLE,
        )
        cues = []
        for segment in segments:
            text = " ".join(segment.text.split())
            if text:
                start, end = srt_time(segment.start), srt_time(segment.end)
                cues.append(f"{len(cues) + 1}\n{start} --> {end}\n{text}\n")
    except (ImportError, OSError, RuntimeError, TypeError, ValueError) as error:
        parser.error(f"本地转写失败：{error}")

    if not cues:
        parser.error("未检测到可转写的语音，请核对音轨。")
    try:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open("x", encoding="utf-8", newline="\n") as handle:
            handle.write("\n".join(cues) + "\n")
    except OSError as error:
        parser.error(f"无法写出 SRT：{error}")

    print(f"字幕条目 {len(cues)}，音频时长 {srt_time(info.duration)}，模型标注语言 {info.language}。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
