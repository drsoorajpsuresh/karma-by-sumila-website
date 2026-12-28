# Karma by Sumila website

Static site for Karma by Sumila, Thrippunithura. Plain HTML, CSS and JavaScript, no build step. It is pre-launch: products, prices, policies and photos are drafts.

## Files

- `index.html` the page
- `styles.css` the styles
- `script.js` shop filters, size picker, enquiry form checks
- `CNAME` custom domain for GitHub Pages (karmabysumila.com)

## Photos still to add

The `img/` folder is not in the repository yet. The photos were stored in the design draft and are 2 to 3 MB each, so they need to be added by hand. Put these files in `img/`, using these names:

hero.jpg, collection-kasavu.jpg, collection-occasion.jpg, machine.jpg, measure-guide.jpg, kurta-aline.jpg, kurta-anarkali.jpg, kurta-printed.jpg, kurti-everyday.jpg, tunic-lace.jpg, kurta-palazzo.jpg, blouse-sweetheart.jpg, blouse-puff.jpg, blouse-designer.jpg, blouse-backless.jpg

The remaining images are already named as in the draft (for example `u-kasavu.jpg`, `ai-kerala.jpg`, `p-1655288828238.jpg`). Copy those across from the draft too. Compress them to around 300 KB before committing, so the page loads quickly.

Until the photos are in place, the page shows broken image icons. Product cards marked "Photo coming soon" are placeholders by design.

## Before launch

- Confirm every price, size, colour and stock status with the studio. The shop lists sample values.
- Write the real Shipping, Returns, Size guide, Privacy, Terms and Grievance officer content. The footer links currently point to `#policies`.
- The enquiry form only checks its fields. It does not send anything yet. Connect it to a form service or your own endpoint, or keep the WhatsApp route.
- Remove the "Pre-launch preview" banner at the top of `index.html` when the site goes live.
- Check the stock-photo credit in the footer and remove it if it does not apply.

## Publishing on GitHub Pages

1. In the repository, open Settings, then Pages.
2. Set the source to the branch you want to publish, at the root folder.
3. The `CNAME` file sets the custom domain. Point karmabysumila.com at GitHub Pages in your DNS settings.
