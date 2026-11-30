import { Link } from "react-router-dom";
import pic from "../../img/image.png";
export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 no-underline">
      <span>
        <span className="block text-[17px] font-extrabold leading-none text-[var(--text)]">
          <img src={pic} alt="" width={150} height={150} />
        </span>
        <span className="mt-1 block text-[10px] font-medium tracking-wide text-[var(--muted)]">
          Connect · Create · Explore
        </span>
      </span>
    </Link>
  );
}
