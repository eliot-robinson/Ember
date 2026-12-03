<p align="center">
  <img src="docs/banner.png" alt="Ember: a terminal-style theme for the Claude desktop app, with a tiny pixel helper" width="100%">
</p>

<p align="center">
  <img src="docs/moods/thinking.svg" alt="Ember thinking" width="120">
  <img src="docs/moods/reading.svg" alt="Ember reading" width="120">
  <img src="docs/moods/writing.svg" alt="Ember editing" width="120">
  <img src="docs/moods/running.svg" alt="Ember running a command" width="120">
  <img src="docs/moods/done.svg" alt="Ember done" width="120">
</p>

**Ember** makes the Claude desktop app's conversations look and feel more like Claude Code in a terminal: a fixed-width font, `>` prompts, `●` replies and coloured `[✻]` tool rows. **Ember** himself is a tiny orange pixel creature who stands beside Claude's working line and acts out what Claude is doing.

It keeps Claude's own background, colours, sizes and spacing, so everything stays as readable as before.

## Install

At the prompt of a Claude Code session in a terminal:

```
/plugin install ember --marketplace eliot-robinson/Ember
```

Answer `y` to add the marketplace, then press Enter to install for your user. Ember starts working right away.

From a shell instead:

```bash
claude plugin install ember --marketplace eliot-robinson/Ember
```

In the Claude desktop app, where `/plugin` doesn't run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `eliot-robinson/Ember`, then **Add plugin**.

Chats that were already open pick it up after `/reload-plugins`. New chats get it automatically.

## The look

<img src="docs/look.png" alt="A sample conversation in Ember: a grey user block with an orange prompt mark, coloured tool rows, an orange heading, a blue link, and Ember beside the working line" width="100%">

| Part | In Ember |
| --- | --- |
| Your messages | A square dark grey block with an orange `>` |
| Claude's replies | Plain text with an orange `●` |
| Headings | Orange |
| Links | Claude's own blue |
| Tool rows | The app's own rows, each with a `[✻]` coloured by kind |
| Working line | Ember stands beside it while Claude works |

The `[✻]` colours:
**blue**: reading files ·
**purple**: the web ·
**orange**: editing ·
**green**: commands ·
**yellow**: waiting for you ·
**red**: something failed ·
**grey**: anything else

## Ember's moods

| | | | | |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/moods/thinking.svg" width="120"><br>thinking | <img src="docs/moods/reading.svg" width="120"><br>reading | <img src="docs/moods/writing.svg" width="120"><br>editing | <img src="docs/moods/running.svg" width="120"><br>running | <img src="docs/moods/asking.svg" width="120"><br>asking you |
| <img src="docs/moods/done.svg" width="120"><br>done | <img src="docs/moods/petted.svg" width="120"><br>petted | <img src="docs/moods/sleeping.svg" width="120"><br>sleeping | <img src="docs/moods/oops.svg" width="120"><br>oops | <img src="docs/moods/idle.svg" width="120"><br>idle |

He only shows up while Claude is working, so he never sits in your way.

## Commands

| Command | What it does |
| --- | --- |
| `/ember pet` | Pets him (hearts!) |
| `/ember off` | Hides Ember. He stays hidden across chats. |
| `/ember on` | Brings him back, and puts the look back if another theme replaced it |
| `/ember` | Toggles him |

## Good to know

- **Desktop app only.** Claude Code in a terminal looks the same as always; the terminal doesn't draw themes.
- **One theme at a time.** If you have another theme plugin on, whichever set its look last wins. Turn the other one off, then type `/ember on`.
- **Headings need to be real headings.** Ember colours `###` headings orange. Bold text on its own line stays white.
- **Free to run.** Ember uses no model calls and no credits.
- **To remove it:** `/plugin uninstall ember`, or turn it off in the plugin list.

## How it's built

Ember is a [Claude Code](https://claude.com/claude-code) plugin made of one hooks module:

- `hooks/register.tsx`: the theme (`$.theme.set` style rules), Ember's moods, the coloured tool-row icons and the `/ember` command.
- `hooks/scene.ts`: every pose of Ember, drawn as pixel-art SVG with CSS animation.
- `tests/ember.test.tsx`: tests for the working line, `/ember` and the tool-row icons (`claude plugin test .`).

The images in this README were drawn from Ember's own art and colours to show the look; your app will look slightly different around them.

## Licence

[MIT](LICENSE): use it, change it, share it.
