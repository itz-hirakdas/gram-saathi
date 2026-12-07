
function SEO({
    title,
    description,
    robots = "index, follow",
    canonical,
    image,
}) {
    const twitterCard = image ? "summary_large_image" : "summary";

    return (
        <>
            {/* Basic SEO */}
            {title && <title>{title}</title>}

            {description && (
                <meta name="description" content={description} />
            )}

            <meta name="robots" content={robots} />

            {canonical && (
                <link rel="canonical" href={canonical} />
            )}

            {/* Open Graph Metadata */}
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content="Gram Saathi WB" />

            {title && (
                <meta property="og:title" content={title} />
            )}

            {description && (
                <meta property="og:description" content={description} />
            )}

            {canonical && (
                <meta property="og:url" content={canonical} />
            )}

            {image && (
                <meta property="og:image" content={image} />
            )}

            {/* Twitter Card Metadata */}
            <meta name="twitter:card" content={twitterCard} />

            {title && (
                <meta name="twitter:title" content={title} />
            )}

            {description && (
                <meta name="twitter:description" content={description} />
            )}

            {image && (
                <meta name="twitter:image" content={image} />
            )}
        </>
    );
}

export default SEO;
