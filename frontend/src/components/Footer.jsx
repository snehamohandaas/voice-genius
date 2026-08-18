/** Page footer with the copyright line. */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-3 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-center items-center">
          <div className="text-gray-600 text-center text-sm md:text-md">
            Copyright © {currentYear} |
            <a
              href="https://www.pfactorial.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline text-blue-700 ms-1"
            >
              Pfactorial Technologies Pvt Ltd
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
