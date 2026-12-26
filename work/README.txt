Chapter video scripts (see skill anatomy-chapter-video).
vo.py: Kokoro voice via kokoro-onnx (pip install kokoro-onnx soundfile; model files from github.com/thewh1teagle/kokoro-onnx releases model-files-v1.0, kept outside the repo in ../models).
render3d.py: 3D stills from explore/?render=1 (needs a local server on :8765, chrome at /usr/bin/google-chrome).
make.py: frames + labels + subtitles (cairo/OpenCV) -> silent.mp4; then mix voice with ffmpeg loudnorm.
Anchors for labels are per chapter (picked from the stills).
exam-plan/video.py: vertical video for cytology/exam-plan/ (voice, stills, test, make). Pictures: tools/histology-guide/photos.py crops + assets/embryology.
tools/exam-plan/pdf.mjs: printable checklist -> assets/guides/cytology-exam-checklist.pdf.
