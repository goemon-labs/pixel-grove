# Pixel Grove

**Zero images. 15,000 animated pixel art sprites in pure JavaScript (CC0).**  
**画像ファイル0枚。HTML/JSのコードだけで動くドット絵 15,000点（無料・商用利用OK）。**

[![Live Catalog](https://img.shields.io/badge/Live%20Catalog-Browse%20Sprites-ffe073?style=for-the-badge&labelColor=25253d)](https://goemon-labs.github.io/pixel-grove/)
[![License: CC0-1.0](https://img.shields.io/badge/License-CC0%201.0-127554?style=for-the-badge&labelColor=25253d)](./LICENSE)
[![Follow on X](https://img.shields.io/badge/X-@Goemon__Tokyo-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/Goemon_Tokyo)

<p align="center">
  <a href="https://goemon-labs.github.io/pixel-grove/">
    <img src="./assets/preview.png" alt="Pixel Grove 5-style animated pixel art preview" width="840">
  </a>
</p>

---

## Highlights / 特徴

- **3,000 Subjects × 5 Art Styles = 15,000 Sprites (Complete)**  
  `8-bit` / `16-bit` / `1-bit (Monochrome)` / `Hi-Bit` / `Isometric` — all drawn consistently per style (not simple resizes or recolors).
- **100% Pure JS Canvas, 12fps Animated, Zero Dependencies**  
  No external image files, no broken asset paths, no build step required. Just paste and draw.
- **Export in Any Format from the Web Catalog**  
  One-click **Copy JS**, **Copy SVG**, **PNG (1x / 2x / 4x)**, **Sprite Sheet PNG**, **Animated GIF**, **HTML**, **JS**, or **Bulk / Individual Download**.
- **AI / Vibe-Coding Friendly**  
  Includes [`llms.txt`](./llms.txt) so coding agents (Claude Code, Cursor, Codex, etc.) can look up subjects and drop animated sprites straight into your app or game.
- **Free & Commercial Use OK (CC0 1.0)**  
  No attribution or notice required. Continuously growing whenever spare AI tokens are available.

---

## Browse & Export / Web図鑑で探して使う

Open the live catalog to browse by art style, search in Japanese or English, switch styles side-by-side, and export directly:

👉 **https://goemon-labs.github.io/pixel-grove/**

### Quick Code Example (3 lines)

Every sprite is a self-contained function returning an HTML `<canvas>` for the given frame number (12fps loop):

```html
<script>
  // Paste any sprite function copied from Pixel Grove (e.g. fox_16bit)
  let frame = 0;
  document.body.append(fox_16bit(0));
  setInterval(() => fox_16bit(++frame), 1000 / 12);
</script>
```

Drawing inside a game loop:

```js
ctx.drawImage(knight_16bit(frame), player.x, player.y);
```

---

## Made with Pixel Grove? Get Featured! / 使用作品ギャラリー（Showcase）

No contact or credit is required to use Pixel Grove.  
However, if you build a game, app, or website with it and let us know, **we'll feature your project with a link on our [Showcase page](https://goemon-labs.github.io/pixel-grove/#showcase) and shout it out on X!**

連絡不要・クレジット不要で自由に使えますが、**「このゲーム／サイトで使ったよ！」と教えていただければ、公式サイトの [Showcase（使用作品一覧）](https://goemon-labs.github.io/pixel-grove/#showcase) に無料で掲載＆Xでもご紹介します！**

- **X (Twitter)**: Mention [`@Goemon_Tokyo`](https://x.com/Goemon_Tokyo) with your project URL
- **GitHub**: [Open a Showcase Issue](https://github.com/goemon-labs/pixel-grove/issues/new?title=%5BShowcase%5D%20)

---

## About & Updates / 制作について

Pixel Grove started as an experiment using spare Codex tokens to generate self-contained, animated pixel art directly in code rather than image generators. New sprites will keep being added whenever spare tokens are available.

**Have a sprite request?** Reply or mention [`@Goemon_Tokyo`](https://x.com/Goemon_Tokyo) on X — popular requests will be prioritized in upcoming batches!

- **Catalog**: https://goemon-labs.github.io/pixel-grove/
- **Creator**: [@Goemon_Tokyo](https://x.com/Goemon_Tokyo)
- **License**: [CC0 1.0 Universal (Public Domain Dedication)](./LICENSE)
