# Tao Zeyu's blog

Personal blog for [blog.taozeyu.com](https://blog.taozeyu.com), built with [Quartz v4.5.2](https://github.com/jackyzha0/quartz/tree/d25a6eabf96751ffca56f8a8139272def7a65041).

```sh
npm ci
npm run build
```

The build writes `public/`. The host must serve extensionless URLs for HTML pages. The build adds the home, article and series indexes even when the published snapshot is empty.

The Obsidian export workflow manages `content/`. Articles live in `content/posts/`, series in `content/series/`, and images in `content/assets/`. Article dates come from the snapshot's `date` metadata. Series use the order of their links to articles. Each article shows navigation for the series that link to it.

The Quartz license is in [LICENSE.txt](LICENSE.txt). Site typography uses Tailwind Typography and the interface uses the Radix color scales.
