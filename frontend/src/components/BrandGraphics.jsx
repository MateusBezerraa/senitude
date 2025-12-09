import React from "react";

import MeioAmarelo from "../assets/MeioAmarelo.svg";
import MeioAzul from "../assets/Cópia de MeioAzul.svg";
import MeioVerde from "../assets/Cópia de MeioVerde.svg";

export default function BrandGraphics() {
  return (
    <>
      {/* <img src={MeioAmarelo} className="decor top-left" alt="" /> */}
      <img src={MeioAzul} className="decor top-right" alt="" />
      <img src={MeioVerde} className="decor bottom-left" alt="" />
    </>
  );
}
