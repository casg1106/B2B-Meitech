export default function Icon({ name, className = "w-4 h-4 md:w-5 md:h-5" }) {
  switch (name) {
    case "ingot":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 14l3-6h8l-3 6H3Z" />
          <path d="M11 14l3-6h7l-3 6h-7Z" />
        </svg>
      );
    case "beam":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="9" width="18" height="6" rx="1" />
          <path d="M7 9v6M17 9v6" />
        </svg>
      );
    case "mold":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M8 9h8M8 12h8M8 15h8" />
        </svg>
      );
    case "inject":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 12h8l2-2 6 6-2 2-6-6-2 2v5H3z" />
        </svg>
      );
    case "gear":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 8a4 4 0 100 8 4 4 0 000-8z" />
          <path d="M3 12h3M18 12h3M12 3v3M12 18v3M5 5l2.1 2.1M16.9 16.9L19 19M19 5l-2.1 2.1M5 19l2.1-2.1" />
        </svg>
      );
    case "star":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 3l2.6 5.2 5.7.8-4.1 4 1 5.7L12 16.9 6.8 18.7l1-5.7-4.1-4 5.7-.8L12 3z" />
        </svg>
      );
    case "hand":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 14s1.5-2 3-2 2 1 3 1 2-1 3-1 2 1 3 1 2-1 3-1 3 2 3 2-2 4-9 4-9-4-9-4z" />
        </svg>
      );
    default:
      return null;
  }
}
