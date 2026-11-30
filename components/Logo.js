import Image from "next/image";
import Link from "next/link";

const Logo = () => {
  return (
    <Link href="/" className="block transition-opacity hover:opacity-70">
      <Image src="/images/logo.svg" width={54} height={43} alt="ינון רחמים, לדף הבית" />
    </Link>
  );
};

export default Logo;
