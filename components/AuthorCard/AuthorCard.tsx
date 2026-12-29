import { FaArrowRight } from "react-icons/fa6";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import styles from "./AuthorCard.module.css";
import type { AuthorCardProps } from "./AuthorCard.types";

export function AuthorCard({ avatarSrc, name, role, website, source }: AuthorCardProps) {
  return (
    <div className={styles.author}>
      <div className={styles.person}>
        <Avatar src={avatarSrc} alt="" size={52} className={styles.photo} />
        <div>
          <p className={styles.name}>{name}</p>
          <p className={styles.role}>{role}</p>
        </div>
      </div>
      <p className={styles.link}>{website.replace(/^https:\/\//, "")}</p>
      <div className={styles.actions}>
        <Button href={website} target="_blank" rel="noreferrer">
          Visit website <FaArrowRight aria-hidden />
        </Button>
        <Button variant="outline" href={source} target="_blank" rel="noreferrer">
          Source
        </Button>
      </div>
    </div>
  );
}
