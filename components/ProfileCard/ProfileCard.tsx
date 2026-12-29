import { FaArrowRight } from "react-icons/fa6";
import { Avatar } from "@/components/Avatar";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { SocialLinks } from "@/components/SocialLinks";
import { Story } from "@/components/Story";
import { TiltCard } from "@/components/TiltCard";
import styles from "./ProfileCard.module.css";
import type { ProfileCardProps } from "./ProfileCard.types";

export function ProfileCard({
  avatarSrc,
  name,
  role,
  story,
  badge,
  connectHref,
  messageHref,
  links,
}: ProfileCardProps) {
  return (
    <TiltCard>
      <article className={styles.card}>
        <header className={styles.cover}>
          <Avatar
            src={avatarSrc}
            alt={name}
            size={760}
            className={styles.photo}
          />
          {badge && (
            <div className={styles.badge}>
              <Badge>{badge}</Badge>
            </div>
          )}
          <div className={styles.title}>
            <h1 className={styles.name}>{name}</h1>
            <p className={styles.role}>{role}</p>
          </div>
        </header>
        <div className={styles.body}>
          <Story {...story} />
          <div className={styles.actions}>
            <Button href={connectHref}>
              Connect <FaArrowRight aria-hidden />
            </Button>
            <Button variant="outline" href={messageHref} target="_blank" rel="noreferrer">
              Message
            </Button>
          </div>
          <SocialLinks links={links} />
        </div>
      </article>
    </TiltCard>
  );
}
