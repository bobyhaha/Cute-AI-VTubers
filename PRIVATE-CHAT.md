# A quiet moment in Afterglow

Every character scene has an optional conversation. The scene stays where you left it. You can close the conversation to make your next story choice.

## Play privately on your Mac

1. Open Terminal in the extracted project folder. Use Node.js 22.2 or later. No package installation is needed to play.
2. Run `npm run private`. If `PPAPI_API_KEY` isn't already set, paste your PPAPI key at the hidden terminal prompt and press Return. Keep your key out of the browser and the project files. You can use a dedicated token with its own quota in [PPAPI Token Management](https://www.ppapi.ai/blogs/quick-start).
3. Open [Afterglow](http://127.0.0.1:4317/afterglow). Start a story and choose an invitation. Press **Talk to GPT**, **Talk to Claude** or **Talk to Gemini** at the top of the scene.
4. Copy the temporary 32-character session code from the terminal into the session field. Enter a line in Chinese, English or another language. Press **Send**. Sending can spend credits even if a reply times out. Nothing is automatically resent.
5. **Back to story** or Escape closes the conversation. Ctrl+C in Terminal shuts the server down and expires the code. Keep the terminal and code off camera if you're streaming. A private chat can still be visible to anyone watching your screen.

The local server accepts only loopback requests. Keep the code private. Running `npm start` or opening the standalone HTML leaves paid dialogue off.

## Try one line with each character

Try asking **「差一点就错过末班车了，你还等我呀？」**. Here are three hand-written examples of the intended voices. Live responses will vary.

- **GPT娘** · 「我查了三遍时刻表。好像只要多看一遍，车就会晚一点开。」
- **Claude娘** · 「我在读书。……别看页码，我知道半小时没翻了。」
- **Gemini娘** · 「快，帮我数到三！我刚跟月亮打赌，你会在三之前出现。」

The [three prompts](novel/voices.js) are original interpretations for the adult cast. GPT is a composed white dragon who remembers tiny details. Claude is a reserved reader whose affection shows through practical gestures. Gemini is an exuberant, perceptive cat who turns coincidences into two-person games. Inspiration comes from the [GPT fan atlas](https://github.com/HABAI182/ai-girls-atlas/blob/main/encyclopedia/personas/gpt.md) and Chinese fan profiles for [Claude娘](https://mobile.moegirl.org.cn/zh-hans/Claude%E5%A8%98) and [Gemini娘](https://zh.moegirl.org.cn/zh-hans/Gemini%E5%A8%98). Different artists interpret these characters differently.

## What goes to the provider

Each Send makes one server-side PPAPI chat request. It includes the role, the current location and relationship, up to six past story beats, the last three exchanges in this conversation, and your new line. It excludes the rest of your save, future choices, the server access code, camera and microphone. The browser holds the conversation in memory. Closing it clears the in-game chat. Provider retention and usage billing are separate. A token count is shown when returned by the provider.

The model gives one line and one of 26 expression cues. The game renders plain text and an animated response. Canonical decisions and endings remain under your control. Inputs are limited to 400 characters. The server requests at most 384 output tokens. No alternative provider or automatic retries are used.

| Role | Default PPAPI route | Optional server setting |
| --- | --- | --- |
| GPT | `gpt-5.4-mini` | `AFTERGLOW_GPT_MODEL` |
| Claude | `claude-sonnet-4.6` | `AFTERGLOW_CLAUDE_MODEL` |
| Gemini | `gemini-3.8-flash` | `AFTERGLOW_GEMINI_MODEL` |

These are configurable defaults. Confirm available model IDs in your own account. Model access, rates and response times vary. A failed request leaves the story playable.

## Hosting

See [the Worker integration notes](web/INSTALL.md). A public game needs a trusted sign-in gateway and a server-side owner allowlist to enable private chat. Both hosted bindings are required. The local session code works only in the Node launcher. The deployment bundle includes neither an owner identity nor an API key.
