/* Home Page. Test page for the SmartPrice application. Includes links to login and register pages. It will be implemented in the main application.*/
import Link from 'next/link';

export default function Home() {
  return (
    <div>
      <h1>SmartPrice</h1>
      <nav>
        <ul>
          <li>
            <Link href="/login">Login</Link>
          </li>
          <li>
            <Link href="/register">Register</Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
