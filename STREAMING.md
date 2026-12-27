# Stream Pocket Stage with OBS

**For a live performance**, capture the **Pocket Stage Output** window. It follows your voice, head motion and keyboard gestures while the studio controls and camera preview stay off screen.

**For an idle avatar** on a break screen, use the [transparent Browser Source](#transparent-browser-source). It runs independently of the studio.

## Start the studio

1. From the project folder, run `npm start` with Node.js 22.2 or newer. Keep that terminal running while you stream.
2. Open [Pocket Stage](http://127.0.0.1:4317/) on the same computer as OBS. Choose **All figures**, pick a look, then select **Open studio**.
3. Choose **Duo** if you want two characters. Set the lead to the one you want to control. Press **V** to switch between close-up and full body.

## Animate the lead

Open **Track**. Each device is optional and starts only when you enable it.

- **Enable mic** and allow microphone access. Speak at your normal volume. Adjust **Sensitivity** until the meter responds to speech and settles during pauses.
- **Enable camera** and allow camera access. Face forward, align your open eyes with the two dots and click **Recenter**. Try turning and tilting your head gently.
- **Without devices**, use manual mode. Move the pointer over the stage to guide the lead and hold **Space** to animate speech. Hand gestures use the controls below.

Pocket Stage processes tracking on your computer. The output window carries the animation only. To let viewers hear you, select your mic once in OBS and check its mixer level.

## Capture a live performance

1. In **Track**, click **Open live output** or press **O**. Allow pop-ups if prompted. A separate window titled **Pocket Stage Output** shows the characters on green. The canvas renders at 1920 × 1080, targeting about 30 fps. Enlarge the window for more capture detail and keep both windows visible.
2. In OBS, put the game or background in your scene first. Add the avatar source above it. On a Mac, use **Sources → + → [macOS Screen Capture](https://obsproject.com/kb/macos-screen-capture-source) → Method → Window Capture**. Select **Pocket Stage Output**, disable **Show cursor**, and grant screen recording permission if requested. On Windows, add **Window Capture** and select the same window.
3. Crop any browser frame from the captured window. Open the source’s **Filters → Effect Filters → + → [Chroma Key](https://obsproject.com/kb/chroma-key-filter)**. Choose **Green**. If hair or clothing disappears, lower **Similarity**. For a green fringe, adjust **Key Color Spill Reduction**.
4. Position the avatar in the OBS preview. Make a short local recording while you talk, tilt your head and press **Q** to wave. Check the edges, audio and timing before starting your stream.
5. When finished, press **O** in the studio to close the output. Turn off the mic and camera in **Track**, or return to the gallery to stop both devices.

**If the pop-up is blocked**, choose the green backdrop in the studio, press **H** to hide controls, then capture that browser window and apply the same green filter. Hide the source in OBS before pressing **H** again to restore the controls.

## Manual controls

Click the studio stage first. Shortcuts work while that window has focus.

| Keys | Action |
| --- | --- |
| **Q / W / E / R** | Wave, wink, bow, hop |
| **Z / S / C / F** | Shy, shake, clap, laugh |
| **1–7** | Smile, joy, pout, love, tears, sleepy, shock |
| **Space** | Hold to animate speech |
| **A / D** or **← / →** | Walk. Hold **Shift** to run. **Home** recenters the characters. |
| **Tab / L / V** | Switch lead, toggle solo or duo, change framing |
| **T** | Eat rice when DeepSeek leads |
| **O / H** | Toggle live output, toggle clean view |

## Transparent Browser Source

1. Choose your solo or duo and framing in the studio. Open **Track → Transparent idle avatar → Copy link**.
2. In OBS, add a **[Browser Source](https://obsproject.com/kb/Browser-Source)**. Leave **Local file** off and paste the whole URL, including the part starting with `#obs`. Set **Width** to **1920**, **Height** to **1080** and **FPS** to **30** if using a custom frame rate. Keep the default transparent CSS. Skip the Chroma Key filter.
3. Check the preview over a colored background. To change the cast or framing, copy a fresh link and replace the URL in OBS.

For example, `http://127.0.0.1:4317/#obs&a=24&duo&b=25` opens Qwen and Kimi. This independent scene starts with no controls, camera or microphone. Changes in your studio window do not transfer to it. Use the live output window above for real-time tracking.

Keep local file paths private. For artwork credits and restrictions on commercial use, see [Artwork and credits](README.md#artwork-and-credits).
