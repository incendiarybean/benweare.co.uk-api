import type {
    NasaArticle,
    NewsArticle,
    UndefinedNews
} from '../common/types.ts';
import {
    dateGenerator,
    fetchArticles,
    isBritishSummerTime,
    retryHandler,
    saveArticles,
    staticRefresher
} from '../common/utils/common-utils.ts';

import axios from 'axios';
import { storage } from '../index.ts';

/**
 * This function gets news for the given outlet
 * @returns {void} - Writes data to storage object
 */
async function getArsTechnicaNews(): Promise<void> {
    const output = await fetchArticles(
        'Ars_Technica',
        'https://arstechnica.com/gadgets/',
        '#main',
        'article'
    );

    await saveArticles(
        output, (
            articles: NewsArticle[], element: Element
        ) => {
            const title: UndefinedNews = element.
                querySelector(
                    'h2'
                )?.
                textContent?.trim();

            if (title) {
                const url: string
                    = element.querySelector(
                        'a'
                    )?.href ?? 'Not Found';

                const date: string = dateGenerator(
                    element.querySelector(
                        'time'
                    )?.getAttribute(
                        'datetime'
                    )
                );

                articles.push(
                    {
                        title,
                        url,
                        date
                    }
                );
            }
        }
    );
}

/**
 * This function gets news for the given outlet
 * @returns {void} - Writes data to storage object
 */
async function getNasaImage(): Promise<void> {
    const [
        year,
        month,
        day
    ] = (new Date).toLocaleDateString(
        'en-UK'
    ).
        split(
            '/'
        ).
        toReversed();

    // Nasa APOD requires a date in the form YYMMDD
    const legacyDateString = [
        year?.slice(
            2
        ),
        month,
        day
    ].join(
        ''
    );

    const { data } = await axios.get<NasaArticle>(
        `https://science.nasa.gov/wp-json/wp/v2/apod-basic/${legacyDateString}`
    );

    const site: string = 'NASA';

    if (data) {
        const articles = [
            {
                title: data.title,
                url: data.url,
                description: decodeURIComponent(
                    data.alt
                ),
                img: data.hdurl,
                date: dateGenerator(
                    data.date
                )
            }
        ];

        storage.write(
            'NEWS', site, 'NASA Daily Image.', articles
        );
    }
}

/**
 * This function gets news for the given outlet
 * @returns {void} - Writes data to storage object
 */
async function getPCGamerNews(): Promise<void> {
    const output = await fetchArticles(
        'PCGamer',
        'https://www.pcgamer.com/uk/news/',
        '[data-list=\'home/latest\']',
        '.listingResult'
    );

    await saveArticles(
        output, (
            articles: NewsArticle[], element: Element
        ) => {
            const title: UndefinedNews = element.
                querySelector(
                    '.article-name'
                )?.
                textContent?.trim();

            if (title) {
                const url: string
                    = element.querySelector(
                        'a'
                    )?.href ?? 'Not Found';

                const img: string
                    = element.
                        querySelector(
                            '.article-lead-image-wrap'
                        )?.
                        getAttribute(
                            'data-original'
                        ) ?? 'Not Found';

                const date: string = dateGenerator(
                    element.
                        querySelector(
                            '.relative-date'
                        )?.
                        getAttribute(
                            'datetime'
                        )
                );

                articles.push(
                    {
                        title,
                        url,
                        img,
                        date
                    }
                );
            }
        }
    );
}

/**
 * This function gets news for the given outlet
 * @returns {void} - Writes data to storage object
 */
async function getRPSNews(): Promise<void> {
    const output = await fetchArticles(
        'Rock_Paper_Shotgun',
        'https://www.rockpapershotgun.com/latest',
        '.blog',
        '.blog__item'
    );

    await saveArticles(
        output, (
            articles: NewsArticle[], element: Element
        ) => {
            const title: UndefinedNews = element.
                querySelector(
                    '.title'
                )?.
                children[0]?.textContent?.trim();

            if (title) {
                const url: string
                    = element.querySelector(
                        'a'
                    )?.href ?? 'Not Found';

                const img: string
                    = element.
                        querySelector(
                            '.thumbnail img'
                        )?.
                        getAttribute(
                            'src'
                        ) ?? 'Not Found';

                const date: string = dateGenerator(
                    element.querySelector(
                        'time'
                    )?.getAttribute(
                        'datetime'
                    )
                );

                articles.push(
                    {
                        title,
                        url,
                        img,
                        date
                    }
                );
            }
        }
    );
}

/**
 * This function gets news for the given outlet
 * @returns {void} - Writes data to storage object
 */
async function getRegisterNews(): Promise<void>{
    const output = await fetchArticles(
        'The_Register',
        'https://www.theregister.com/security',
        '#main',
        'article'
    );

    await saveArticles(
        output, (
            articles: NewsArticle[], element: Element
        ) => {
            const title: UndefinedNews = element.
                querySelector(
                    'h2'
                )?.
                textContent?.trim();

            if (title) {
                const url: string = element.querySelector(
                    'a'
                )?.href ?? 'Not Found';
                const datetime: string | null | undefined = element.
                    querySelector(
                        'time'
                    )?.
                    getAttribute(
                        'datetime'
                    );

                if (datetime) {
                    const date: string = dateGenerator(
                        new Date(
                            datetime
                        ).toISOString()
                    );

                    articles.push(
                        {
                            title,
                            url,
                            date
                        }
                    );
                }
            }
        }
    );
}

/**
 * This function gets news for the given outlet
 * @returns {void} - Writes data to storage object
 */
async function getUKNews(): Promise<void> {
    const output = await fetchArticles(
        'BBC',
        'https://www.bbc.co.uk/news/england',
        '[role="list"]',
        '[type="article"]'
    );

    await saveArticles(
        output, (
            articles: NewsArticle[], element: Element
        ) => {
            // Latest News articles have a hidden span reporting the publishing time
            // We only want latest articles, so only get Articles that have a second child element
            const title: string | undefined
                = element.querySelector(
                    '[role="text"]'
                )?.childNodes[1]?.
                    textContent ?? undefined;

            if (title) {
                const img: UndefinedNews
                    = element.querySelector(
                        'img'
                    )?.src ?? 'Not Found';

                let url: string
                    = element.querySelector(
                        'a'
                    )?.href ?? 'Not Found';

                if (!url.includes(
                    'Not Found'
                ) && !url.includes(
                    'https://'
                )) {
                    url = `https://www.bbc.co.uk${url}`;
                }

                const publishedTime: UndefinedNews
                    = element.querySelector(
                        'h3'
                    )?.firstChild?.textContent;

                // Assuming Latest News only has today's news (most probably)
                // Parse the published date (e.g 12:00) to today's date/time
                const date = new Date;

                if (publishedTime?.match(
                    /\d{1,2}:\d{1,2}/g
                )) {
                    const [
                        hour,
                        minute
                    ] = publishedTime.split(
                        ':'
                    ) as [string, string];

                    // Adjust for BST
                    if (isBritishSummerTime() === true) {
                        date.setHours(
                            date.getHours() + 1
                        );
                    }

                    // If the article published time is ahead of current time, assume it was collected yesterday
                    const currentTime = date.getTime();

                    date.setHours(
                        parseInt(
                            hour
                        ), parseInt(
                            minute
                        )
                    );
                    const articleTime = date.getTime();

                    if (articleTime > currentTime) {
                        date.setDate(
                            date.getDate() - 1
                        );
                    }
                }

                articles.push(
                    {
                        title,
                        url,
                        img,
                        date: date.toISOString()
                    }
                );
            }
        }
    );
}

function getNews(): void {
    retryHandler(
        getArsTechnicaNews, 5
    );
    retryHandler(
        getNasaImage, 5
    );
    retryHandler(
        getPCGamerNews, 5
    );
    retryHandler(
        getRPSNews, 5
    );
    retryHandler(
        getRegisterNews, 5
    );
    retryHandler(
        getUKNews, 5
    );
}

staticRefresher(
    240000, getNews
);

export {
    getArsTechnicaNews, getNasaImage, getPCGamerNews, getRPSNews, getRegisterNews, getUKNews, getNews
};
