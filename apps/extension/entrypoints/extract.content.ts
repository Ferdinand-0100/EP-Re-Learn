import { Readability } from '@mozilla/readability';

export default defineContentScript({
    matches: ['<all_urls>'],
    registration: 'runtime',
    main() {
    if ((window as any).__relearnLoaded) return;
    (window as any).__relearnLoaded = true;

    browser.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (msg?.type !== 'EXTRACT') return;

        const article = new Readability(document.cloneNode(true) as Document).parse();

        sendResponse({
            url: location.href,
            title: article?.title || document.title,
            text: article?.textContent || '',
            excerpt: article?.excerpt || undefined,
            siteName: article?.siteName || undefined,
            lang: article?.lang || document.documentElement.lang || undefined,
        });

        return true;
        });
    },
});