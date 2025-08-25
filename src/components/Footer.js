export default function Footer() {
  return (
    <footer className="py-4 mt-8 border-t border-dark-gray">
      <div className="container mx-auto px-4 text-center">
        <p>&copy; {new Date().getFullYear()} Libero. All rights reserved.</p>
      </div>
    </footer>
  );
}
