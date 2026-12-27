# Talking to the Afterglow cast

The scripted story, photo booth, and six endings work without any API. Live conversation is optional. Each **Send** may spend credits on the connection named above the dialogue. Closing chat returns you to the same moment in the story.

## Use your own provider in the game

1. Open `Afterglow.html` and choose **Connect AI**. You can also select **Talk** after choosing a character.
2. Pick PPAPI, OpenRouter or **Custom**. Custom providers need an OpenAI-compatible Chat Completions API. Enter an HTTPS base URL such as `https://api.example.org/v1`, or a full URL ending in `/chat/completions`. Check the destination shown below the model field.
3. Enter a model ID available to your account. A single player model acts out different personalities for each route. Use a separate limited key only if the provider supports browser use. Keep production and shared keys in a terminal. Changing providers clears the key field.
4. Choose **Use connection**. This selects your settings without making a billable test call. Choose a character and press **Talk**. Type in any language and press **Send**.
5. Use **API** during a conversation or **AI settings** on the title screen to change or disconnect. Switching clears that conversation. Reloading or leaving the page forgets the in-game key. Your story progress remains saved separately.

The game sends the request straight to the selected provider. It omits browser cookies and the page referrer, rejects redirects, and never forwards your personal key to the shared chat service. Keys stay in the tab's memory. A compromised browser or extension may still read them. Decline password-manager prompts to save a token. Check your provider's data and spending policies. [PPAPI's quick start](https://www.ppapi.ai/blogs/quick-start) explains token quotas.

## Use the terminal for private keys or local models

If your provider blocks browser requests, including those from a downloaded HTML file, use the local launcher. This also supports local models that expose a compatible endpoint.

1. Extract the source ZIP. Open a terminal inside the folder containing `package.json`. Use Node.js 22.2 or later. No dependency installation is needed for play.
2. Run `npm run connect`. Enter the API base URL, model ID and your key at the terminal prompts. The key prompt hides your input. For a model on the same computer you may use a loopback URL such as `http://127.0.0.1:11434/v1` and leave the key blank if permitted. Remote servers require HTTPS and a key.
3. Open [Afterglow](http://127.0.0.1:4317/afterglow). Choose a character, then **Talk**. Check the terminal provider and paste the temporary 32-character **session code** in the session field. Keep the key and code off camera. Anyone watching your screen could see the conversation.
4. Press **Back to story** or Escape to close chat. Ctrl+C stops the server and expires the session code. To switch terminal providers, restart the launcher.

The launcher also accepts `AFTERGLOW_PLAYER_BASE`, `AFTERGLOW_PLAYER_MODEL` and `AFTERGLOW_PLAYER_KEY` in its environment. Your browser cannot change the terminal's upstream destination. Failures stay on your connection. No request is retried against the owner's account.

## Owner PPAPI mode

Use `npm run private` from the source directory for the original per-character routing. Supply your own PPAPI token at the hidden prompt or through `PPAPI_API_KEY`. Use the printed session code as above. This option is separate from the player launcher. On a hosted site, only the signed-in owner can access the owner's credentials through the private server route. Guests can play the story and use their own connections.

## Try one line with each character

Try asking **「差一点就错过末班车了，你还等我呀？」**. Here are three hand-written examples of the intended voices. Live responses will vary.

- **GPT娘** · 「我查了三遍时刻表。好像只要多看一遍，车就会晚一点开。」
- **Claude娘** · 「我在读书。……别看页码，我知道半小时没翻了。」
- **Gemini娘** · 「快，帮我数到三！我刚跟月亮打赌，你会在三之前出现。」

The [three prompts](novel/voices.js) are original interpretations for the adult cast. GPT is a composed white dragon who remembers tiny details. Claude is a reserved reader whose affection shows through practical gestures. Gemini is an exuberant, perceptive cat who turns coincidences into two-person games. Inspiration comes from the [GPT fan atlas](https://github.com/HABAI182/ai-girls-atlas/blob/main/encyclopedia/personas/gpt.md) and Chinese fan profiles for [Claude娘](https://mobile.moegirl.org.cn/zh-hans/Claude%E5%A8%98) and [Gemini娘](https://zh.moegirl.org.cn/zh-hans/Gemini%E5%A8%98). Different artists interpret these characters differently.

## What goes to the provider

Each Send requests one reply from the selected provider. It includes the role, the current location and relationship, up to six past story beats, the last three exchanges in this conversation, and your new line. It excludes the rest of your save, future choices, the server access code, camera and microphone. The browser holds the conversation in memory. Closing it clears the in-game chat. Provider retention and usage billing are separate. A token count is shown when returned by the provider.

The model gives one line and one of 26 expression cues. The game renders plain text and an animated response. Canonical decisions and endings remain under your control. Inputs are limited to 400 characters. The server requests at most 384 output tokens. No alternative provider or automatic retries are used.

## Owner routing defaults

| Role | Default PPAPI route | Optional server setting |
| --- | --- | --- |
| GPT | `gpt-5.4-mini` | `AFTERGLOW_GPT_MODEL` |
| Claude | `claude-sonnet-4.6` | `AFTERGLOW_CLAUDE_MODEL` |
| Gemini | `gemini-3.8-flash` | `AFTERGLOW_GEMINI_MODEL` |

These are configurable defaults. Confirm available model IDs in your own account. Model access, rates and response times vary. A failed request leaves the story playable.

## Hosting

See [the Worker integration notes](web/INSTALL.md). A public game needs a trusted sign-in gateway and a server-side owner allowlist to enable owner-funded chat. Player-supplied connections work without these bindings. The local session code works only in the Node launcher. The deployment bundle includes neither an owner identity nor an API key.
