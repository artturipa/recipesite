import { useRef, useState } from "react";
import RecipeText from "./RecipeText";
import { useWakeLock } from "lib/use-wake-lock";

// The recipe on the full screen in large text. The screen stays on, and ingredients and steps
// can be ticked off. The ticks stay until the user leaves the recipe.
export default function CookingMode({ recipe }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const awake = useWakeLock(open);

  function start() {
    setUsed(true);
    setOpen(true);
    dialog.current.showModal();
  }

  return (
    <>
      <button type="button" className="cookButton" onClick={start}>
        Aloita kokkaus
      </button>
      <dialog
        ref={dialog}
        className="cookMode"
        aria-label={`Kokkaustila: ${recipe.title}`}
        onClose={() => setOpen(false)}
      >
        <div className="cookBar">
          <div>
            <strong>{recipe.title}</strong>
            <span role="status">{awake && "Näyttö pysyy päällä"}</span>
          </div>
          <button type="button" onClick={() => dialog.current.close()}>
            Lopeta
          </button>
        </div>
        <div className="postMarkdown cookText">
          {used && <RecipeText content={recipe.content} checkable />}
        </div>
      </dialog>
    </>
  );
}
