import avatar from "@/public/profile/avatar.jpg";
import { ProfileCard } from "@/components/ProfileCard";
import { WaveField } from "@/components/WaveField";
import { emailLink, whatsappLink } from "@/lib/links";

const EMAIL = "jayaharisai1212@gmail.com";
const WHATSAPP_NUMBER = "918977482155"; // country code + number, digits only
const WHATSAPP_MESSAGE = "Hey, hi Jay!\nLet's connect and discuss something interesting.";

export default function Home() {
  const whatsapp = whatsappLink(WHATSAPP_NUMBER, WHATSAPP_MESSAGE);

  return (
    <main>
      <WaveField />
      <ProfileCard
        avatarSrc={avatar}
        badge="Jay"
        name="Tothala Jayaharisai"
        role="Senior AI Engineer"
        story={{
          question: "Why is this still so hard?",
          answer: "That question gets me hooked. I build, break and learn until it feels simple.",
        }}
        connectHref={emailLink(EMAIL)}
        messageHref={whatsapp}
        links={[
          { network: "linkedin", href: "https://www.linkedin.com/in/jayaharisai-tothala-5a10b2252/" },
          { network: "github", href: "https://github.com/jayaharisai" },
          { network: "whatsapp", href: whatsapp },
        ]}
      />
    </main>
  );
}
