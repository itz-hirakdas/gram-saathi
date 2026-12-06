
function SEO({ title, description, robots = "index, follow", canonical }) {
    return (
        <>
            <title>{title}</title>

            {description && (
                <meta name="description" content={description} />
            )}

            <meta name="robots" content={robots} />

            {canonical && (
                <link rel="canonical" href={canonical} />
            )}
        </>
    );
}

export default SEO;
