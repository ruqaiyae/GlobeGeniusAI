import Image from "next/image";

// The logo file has empty space around the drawing, so the box crops it.
export function Logo() {
  return (
    <div className="h-16 w-32 overflow-hidden md:h-20 md:w-40">
      <Image
        src="/Logo.png"
        width={500}
        height={500}
        alt="Globe Genius"
        className="h-full w-full scale-125 object-cover"
        priority
      />
    </div>
  );
}
