import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const ROLE_TONE = {
  user: "bg-river-100 text-river-700",
  operator: "bg-paddy-100 text-paddy-800",
  admin: "bg-plum-50 text-plum-700",
} as const;

/** Profile photo, or initials on the role's kit colour (kit navbar / sidebar avatar). */
export function UserAvatar({
  name,
  image,
  role = "user",
  className,
}: {
  name: string | null | undefined;
  image?: string | null;
  role?: keyof typeof ROLE_TONE;
  className?: string;
}) {
  return (
    <Avatar className={cn("size-10", className)}>
      {image && <AvatarImage src={image} alt="" referrerPolicy="no-referrer" className="object-cover" />}
      <AvatarFallback className={cn("font-semibold", ROLE_TONE[role])}>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
