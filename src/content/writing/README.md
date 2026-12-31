# Adding an article

1. Copy `what-does-your-button-promise.tsx` in this folder. The new file's name becomes the address:
   `where-is-your-order.tsx` opens at `/writing/where-is-your-order`.
2. Change the words at the top:
   - `title`: the headline.
   - `intro`: the line under the headline, on the article.
   - `teaser`: the line under the title on the Writing page.
   - `description`: for search engines and link previews.
   - `added`: the date, as `YYYY-MM-DD`. It only decides the order (newest first) and is never shown.
   - `previewAlt`: what the preview picture shows, for people who can't see it.
3. Choose the opening picture in `opening`. It gets `still`, which is true on the Writing page: draw the same picture
   there, but with nothing to press, because the whole block is a link.
4. Write the article in `body`, using the parts below.
5. Save a 1200 x 630 picture as `public/og/<file name>.jpg`. Until then the Writing page's picture is used.

That's all. The Writing page, the menu highlight and the sitemap pick the article up by themselves.

## The parts

They are all in `src/components/writing`.

| Part | What it is |
| --- | --- |
| `Reading` | The reading column. Put `<p>` and `<h2>` inside. |
| `Figure` | Holds a diagram. `wide` makes it wider than the text, and `caption` is optional. |
| `Question` | One question across the whole screen. |
| `Messages` | A short chat. |
| `BehindTheButton` | Buttons that play what happens after a tap. |
| `ScreenFlow` | App screens with a switch between two sets of button labels. Its pictures are in `screen-pictures.tsx`. |
| `ScreenAnswers` | One app screen beside the questions it answers, with a switch between versions. |
| `FloorPlan` | The floor plan with a button on it, for an opening picture. |

Every diagram takes its words from the article file. The Back link, the follow button and the footer are added for you.
