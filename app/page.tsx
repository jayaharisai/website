import avatar from "@/public/profile/avatar.jpg";
import offlineFlagPoster from "@/public/projects/offlineflag.webp";
import { AboutSection } from "@/components/AboutSection";
import { CardStack } from "@/components/CardStack";
import { PostGlobe } from "@/components/PostGlobe";
import { ProfileCard } from "@/components/ProfileCard";
import { ShowcaseCard } from "@/components/ShowcaseCard";
import { SilkBackdrop } from "@/components/SilkBackdrop";
import { SkillsHero } from "@/components/SkillsHero";
import { SpringSection } from "@/components/SpringSection";
import type { SocialLink } from "@/components/SocialLinks";
import { ThemeToggle } from "@/components/ThemeToggle";
import { about } from "@/lib/about";
import { emailLink, whatsappLink } from "@/lib/links";
import { offlineFlag } from "@/lib/projects";
import { posts } from "@/lib/posts";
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
      <SilkBackdrop finish="satin" fixed />
      <CardStack
        next={
          <SpringSection>
            <AboutSection
              label="About me"
              {...about}
              linksLabel="Social"
              links={links}
            />
          </SpringSection>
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
          site={{
            url: offlineFlag.url,
            pageWidth: 820,
            fromTop: 80,
            poster: offlineFlagPoster,
          }}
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
      <SpringSection>
        <SkillsHero
          label="My skills"
          title={
            <>
              How I <em>trained</em> my brain on <em>all</em> of these.
            </>
          }
          text="Agents, RAG and fine-tuning, built into systems that run on the cloud. Still learning every day."
          action={{ label: "Let's talk", href: whatsapp }}
          skills={skillGroups.flatMap((group) => group.skills)}
        />
      </SpringSection>
      <PostGlobe
        label="Blog"
        title={
          <>
            Notes on what I <em>build</em> and <em>break</em>.
          </>
        }
        status="Read"
        author="Tothala Jayaharisai"
        posts={posts}
      />
      <ThemeToggle />
    </main>
  );
}
