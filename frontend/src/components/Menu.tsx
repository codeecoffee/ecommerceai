"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Image
        src="/menu.png"
        alt="menu icon"
        width={28}
        height={28}
        className="cursor-pointer"
        onClick={() => setOpen((prev) => !prev)}
      />
      {open && (
        <div className="absolute bg-black text-white left-0 top-20 w-full h-[calc(100vh-80px)] flex flex-col items-center justify-center w-ful gap-8 text-xl z-10">
          <Link href="/">HomePage </Link>
          <Link href="/">HomePage </Link>
          <Link href="/">HomePage </Link>
          <Link href="/">HomePage </Link>
          <Link href="/">HomePage </Link>
        </div>
      )}
    </div>
  );
}
