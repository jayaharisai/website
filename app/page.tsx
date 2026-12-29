import avatar from "@/public/profile/avatar.jpg";
import { CardStack } from "@/components/CardStack";
import { ProfileCard } from "@/components/ProfileCard";
import { ShowcaseCard } from "@/components/ShowcaseCard";
import { WaveField } from "@/components/WaveField";
import { emailLink, whatsappLink } from "@/lib/links";
import { offlineFlag } from "@/lib/projects";

const EMAIL = "jayaharisai1212@gmail.com";
const WHATSAPP_NUMBER = "918977482155"; // country code + number, digits only
const WHATSAPP_MESSAGE = "Hey, hi Jay!\nLet's connect and discuss something interesting.";

// placeholders until there is real content
const PLACEHOLDERS = ["02", "03", "04"];
const DETAILS = ["The problem", "What I built", "How it works", "What I learned"].map((heading) => ({
  heading,
  text: "Dummy text for now. Describe this part of the project in a few lines, so a visitor understands what happened and why it mattered.",
}));

export default function Home() {
  const whatsapp = whatsappLink(WHATSAPP_NUMBER, WHATSAPP_MESSAGE);

  return (
    <main>
      <WaveField />
      <CardStack>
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
        <ShowcaseCard
          number="01"
          tag="Live site"
          title={offlineFlag.title}
          text={offlineFlag.text}
          details={offlineFlag.sections}
          design={offlineFlag.design}
          site={{ url: offlineFlag.url, pageWidth: 820, fromTop: 80 }}
          author={{
            avatarSrc: avatar,
            name: "Tothala Jayaharisai",
            role: "Senior AI Engineer",
            website: offlineFlag.url,
            source: offlineFlag.source,
          }}
        />
        {PLACEHOLDERS.map((number) => (
          <ShowcaseCard
            key={number}
            number={number}
            tag="Dummy"
            title="Project title"
            text="A short line about what this project does and why it matters."
            details={DETAILS}
          />
        ))}
      </CardStack>
    </main>
  );
}
