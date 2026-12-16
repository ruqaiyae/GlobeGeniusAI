import Image from "next/image";

// The plane and its dotted flight path. On wide screens the headline sits
// under the curve; on phones it goes below the picture.
export default function Hero() {
  return (
    <div className="relative pt-5 md:pt-8">
      <Image
        src="/Plane.png"
        width={1273}
        height={381}
        alt=""
        className="h-auto w-full md:absolute md:inset-x-0 md:top-8"
        priority
      />
      {/* The % spacing grows with the picture, so the text never touches the plane */}
      <div className="relative mt-2 md:mt-0 md:pb-[9%] md:pt-[11.5%]">
        <h1 className="font-montserrat text-4xl font-bold tracking-tight text-navy md:text-5xl lg:text-6xl">
          From destination to details
        </h1>
        <p className="mt-3 font-montserrat text-xl font-medium text-ocean md:text-2xl lg:text-3xl">
          Let your trip build itself
        </p>
      </div>
    </div>
  );
}
