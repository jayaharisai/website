import avatar from "@/public/profile/avatar.jpg";
import { AboutSection } from "@/components/AboutSection";
import { CardStack } from "@/components/CardStack";
import { NeuralScene } from "@/components/NeuralScene";
import { ProfileCard } from "@/components/ProfileCard";
import { ShowcaseCard } from "@/components/ShowcaseCard";
import type { SocialLink } from "@/components/SocialLinks";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WaveField } from "@/components/WaveField";
import { about } from "@/lib/about";
import { emailLink, whatsappLink } from "@/lib/links";
import { offlineFlag } from "@/lib/projects";
import { skillGroups } from "@/lib/skills";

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
  const links: SocialLink[] = [
    { network: "linkedin", href: "https://www.linkedin.com/in/jayaharisai-tothala-5a10b2252/" },
    { network: "github", href: "https://github.com/jayaharisai" },
    { network: "whatsapp", href: whatsapp },
  ];

  return (
    <main>
      <WaveField />
      <CardStack
        next={
          <AboutSection
            label="About me"
            {...about}
            linksLabel="Social"
            links={links}
          />
        }
      >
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
          links={links}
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
      <NeuralScene
        label="My skills"
        title="How I trained my brain on all of these"
        groups={skillGroups}
      />
      <ThemeToggle />
    </main>
  );
}
