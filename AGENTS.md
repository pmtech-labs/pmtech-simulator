<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## School branding (white label)
- Theme overrides come only from `BrandingProvider` (`src/components/branding`) using `brandCssVars` in `src/lib/branding.ts`; never hard-code a school colour in a component. Why: one place decides where a school brand applies (never `/admin`).
- Accent-coloured text on light or tinted backgrounds uses `text-accent-ink`; `text-accent-foreground` is only for text on `bg-accent`. Why: a school accent can be dark, which makes its foreground white.
- Render our logo through the `BrandLogo` components so the school logo replaces it automatically.

