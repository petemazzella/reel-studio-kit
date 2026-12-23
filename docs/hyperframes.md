# HyperFrames, for the big pieces

The studio's own graphics are small canvas programs the editor draws live, so they're free, editable and need no render. [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0) is the next step up: Claude writes a web page with a timeline and renders it to video. Use it for a long explainer, a 3D move or a whole faceless video.

```
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes
```
Then ask, for example: "Use hyperframes to make a 6-second full-screen 1080x1920 animation of …, in the look of styles/screenprint/STYLE.md." Render an `.mp4` and drop it into the video in the editor as a full-screen clip.

It isn't part of the automatic flow, and none of the graphics in this kit were made with it.
