import React from "react";
import styled from "styled-components";
import Audio from "./Audio";
import Blockquote from "./Blockquote";
import EditorialList from "./EditorialList";
import Headline from "./Headline";
import ImagenesDosColumnas from "./ImagenesDosColumnas";
import ImagenFullscreen from "./ImagenFullscreen";
import largeQuote from "./largeQuote";
import ParrafoColumna from "./ParrafoColumna";
import ParrafosColumnas from "./ParrafosColumnas";
import TextoImagen from "./TextoImagen";
import Video from "./Video";

const modulesArr = [
  { name: "editorialList", comp: EditorialList },
  { name: "audio", comp: Audio },
  { name: "blockquote", comp: Blockquote },
  { name: "largeQuote", comp: largeQuote },
  { name: "headline", comp: Headline },
  { name: "imagenesDosColumnas", comp: ImagenesDosColumnas },
  { name: "imagenFullscreen", comp: ImagenFullscreen },
  { name: "parrafoColumna", comp: ParrafoColumna },
  { name: "parrafosColumnas", comp: ParrafosColumnas },
  { name: "textoImagen", comp: TextoImagen },
  { name: "video", comp: Video },
];

function rhythm(module) {
  switch (module.name) {
    case "parrafoColumna":
      return "text";
    case "parrafosColumnas":
      return "text-columns";
    case "headline":
      return "heading";
    case "blockquote":
      return module.editorialTreatment === "quote" ? "quote" : "heading";
    case "imagenFullscreen":
    case "imagenesDosColumnas":
      return "image";
    default:
      return module.name;
  }
}

const Modules = ({ editorialModule, props }) => {
  let final_arr = [];

  editorialModule.forEach((edMod) => {
    modulesArr.forEach((mMod) => {
      if (edMod["_type"] === mMod.name) {
        final_arr.push({ ...edMod, ...mMod });
      }
    });
  });

  return (
    <ModulesWrapper>
      {final_arr.map((Module, i) => (
        <div key={Module._key || i} data-rhythm={rhythm(Module)}>
          <Module.comp data={Module} props={props} />
        </div>
      ))}
    </ModulesWrapper>
  );
};

const ModulesWrapper = styled.div`
  --transition-gap: 48px;
  --before-heading: 56px;
  --after-heading: 20px;
  --image-gap: 24px;
  --column-change: 56px;
  --between-columns: 64px;
  --text-video: 72px;
  @media (max-width: 680px) {
    --transition-gap: 40px;
    --before-heading: 48px;
    --after-heading: 16px;
    --image-gap: 20px;
    --column-change: 40px;
    --between-columns: 48px;
    --text-video: 56px;
  }

  /* Each boundary belongs to the incoming module. */
  > [data-rhythm] { display: flow-root; padding-top: var(--transition-gap); }
  > [data-rhythm="text-columns"] + [data-rhythm="text-columns"] { padding-top: var(--between-columns); }
  > [data-rhythm="text"] + [data-rhythm="text"] { padding-top: 16px; }
  > [data-rhythm="text"] + [data-rhythm="text-columns"],
  > [data-rhythm="text-columns"] + [data-rhythm="text"] { padding-top: var(--column-change); }
  > [data-rhythm|="text"] + [data-rhythm="video"],
  > [data-rhythm="video"] + [data-rhythm|="text"] { padding-top: var(--text-video); }
  > [data-rhythm="image"] + [data-rhythm="image"] { padding-top: var(--image-gap); }
  > [data-rhythm|="text"] + [data-rhythm="editorialList"],
  > [data-rhythm="heading"] { padding-top: var(--before-heading); }
  > [data-rhythm="heading"] + [data-rhythm] { padding-top: var(--after-heading); }
  > [data-rhythm="largeQuote"],
  > [data-rhythm="largeQuote"] + [data-rhythm] { padding-top: 56px; }

  @media (max-width: 680px) {
    p, li { font-size: 1rem !important; }
    .meta p, .meta {
      font-size: var(--meta) !important;
      line-height: 140%;
    }
  }
`;

export default Modules;