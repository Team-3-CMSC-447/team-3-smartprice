import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";
export default function Home() {
  return (
    <div>

      <div>
        <Link href="/login">
          Log In
        </Link>

      </div>

      <div style={{ display: "flex", justifyContent: 'center', alignItems: 'center', paddingTop: '0px' }}>
        <Image
          src="/logo.png"
          alt="smartprice logo"
          width={907}
          height={360}
        />
      </div>

      <div></div>

    </div>
  );
}
