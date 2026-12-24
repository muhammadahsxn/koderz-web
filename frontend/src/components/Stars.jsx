// A row of stars, with the earned ones filled in. <Stars count={2} total={3} />
export default function Stars({ count, total = 3 }) {
    return (
        <span className="stars" role="img" aria-label={`${count} of ${total} stars`}>
            {Array.from({ length: total }, (_, index) => (
                // The class "on" fills the star. The path is the drawing of one star
                <svg key={index} className={`star ${index < count ? "on" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" />
                </svg>
            ))}
        </span>
    );
}
