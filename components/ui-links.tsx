import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, FileText } from "lucide-react";
import { Text } from "@/components/locale";
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

const arrows = { down: ArrowDown, left: ArrowLeft, right: ArrowRight, up: ArrowUp, external: ArrowUpRight };
const variants = { primary: "button button-primary", secondary: "button button-outline", text: "text-link" };

type ActionLinkProps = Pick<ComponentPropsWithoutRef<"a">, "aria-label" | "className" | "download"> & {
  href: string;
  children: ReactNode;
  variant?: keyof typeof variants;
  arrow?: keyof typeof arrows;
  icon?: ReactNode;
  external?: boolean;
};

export function ActionLink({ href, children, className, variant = "text", arrow, icon, external, download, ...props }: ActionLinkProps) {
  const Arrow = arrows[arrow ?? (external ? "external" : "right")];
  const classes = [variants[variant], className].filter(Boolean).join(" ");
  const indicator = (arrow || external) && <Arrow size={16} aria-hidden="true" />;
  const content = <>{icon}{arrow === "left" && indicator}{children}{arrow !== "left" && indicator}</>;

  if (external || download || !href.startsWith("/")) {
    return <a href={href} className={classes} download={download} {...props}
      target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>{content}</a>;
  }
  return <Link href={href} className={classes} {...props}>{content}</Link>;
}

type ExternalLinkProps = Omit<ActionLinkProps, "external">;

export function ExternalLink(props: ExternalLinkProps) {
  return <ActionLink {...props} external />;
}

export function GitHubLink({ children = "GitHub", ...props }: Omit<ExternalLinkProps, "children" | "icon"> & { children?: ReactNode }) {
  return <ExternalLink {...props} icon={<span className="github-mark" aria-hidden="true" />}>{children}</ExternalLink>;
}

export function ResumeLink() {
  return <ActionLink href="/resume/" variant="secondary" icon={<FileText size={16} aria-hidden="true" />}><Text value="이력서" /></ActionLink>;
}
