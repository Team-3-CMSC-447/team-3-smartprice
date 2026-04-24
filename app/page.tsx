"use client";

import { useEffect, useState } from "react";
import { SmartPriceLogo } from "@/components/SmartPriceLogo";
import styles from "./page.module.css";

const TAG_CAROUSEL = [
  { id: "tag", text: "Compare · track · save" },
  { id: "hook", text: "Shop smarter · spend less" },
  { id: "search", text: "One search, every listing" },
] as const;

const TAG_SLIDE_MS = 3400;

export default function Home() {
  const [tagIndex, setTagIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTagIndex((i) => (i + 1) % TAG_CAROUSEL.length);
    }, TAG_SLIDE_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main className={styles.home}>
      <div className={styles.intro}>
        <div className={styles.brandBlock}>
          <SmartPriceLogo className={styles.wordmark} />
          <div className={styles.taglines}>
            <div className={styles.taglinesLayer}>
              {TAG_CAROUSEL.map((item, i) => (
                <p
                  key={item.id}
                  className={`${styles.tagline} ${i === tagIndex ? styles.taglineVisible : ""}`}
                >
                  {item.text}
                </p>
              ))}
            </div>
            <div className={styles.taglineDots} role="presentation">
              {TAG_CAROUSEL.map((item, i) => (
                <span
                  key={item.id}
                  className={`${styles.taglineDot} ${i === tagIndex ? styles.taglineDotOn : ""}`}
                />
              ))}
            </div>
          </div>
        </div>

        <h1 className={styles.headline}>
          Find <span className={styles.headlineHighlight}>smarter</span> prices
        </h1>
        <p className={styles.lead}>
          Same product, every listing—one search to see the real price before
          you check out.
        </p>
        <div className={styles.divider} aria-hidden />

        <div className={styles.searchPanel}>
          <form className={styles.searchForm} action="/search" method="get">
            <div className={styles.searchRow}>
              <input
                className={styles.searchInput}
                name="query"
                type="search"
                placeholder="Search products, brands, or categories…"
                autoComplete="off"
                aria-label="Search for a product"
              />
              <button className={styles.searchButton} type="submit">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
