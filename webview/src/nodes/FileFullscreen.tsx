import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { basename, dirname } from '../../../src/shared/paths';
import { useBoard, useBoardStore } from '../useBoard';
import { Codicon } from '../ui/icons';
import { keepNativeUndo } from '../ui/textKeys';

interface Props {
  /** The file reference whose edit this is: the draft lives in `fileEdits[nodeId]`. */
  nodeId: string;
  path: string;
  /** Called after the edit is ended (saved). */
  onClose(): void;
}

/**
 * The text of a file reference over the whole page, for editing: the same draft as the in-place editor, saved the
 * same way when it closes (Esc, the close button).
 */
export function FileFullscreen({ nodeId, path, onClose }: Props) {
  const store = useBoardStore();
  const edit = useBoard((s) => s.fileEdits[nodeId]);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = areaRef.current;
    if (el) {
      el.focus({ preventScroll: true });
      el.setSelectionRange(0, 0);
    }
  }, []);

  if (!edit) return null;

  const close = () => {
    store.getState().endFileEdit(nodeId);
    onClose();
  };
  const dir = dirname(path);

  return createPortal(
    <div
      className="eb-file-full"
      role="dialog"
      aria-label={`Edit ${path}`}
      onKeyDown={(e) => {
        // Keys stay here: the board behind must not delete, move or switch tools.
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      }}
    >
      <header className="eb-file-full-head">
        <Codicon name="file" className="eb-file-icon" />
        <span className="eb-path" title={path}>
          {dir !== '' && <span className="eb-path-dir">{dir}/</span>}
          <span className="eb-path-base">{basename(path)}</span>
        </span>
        <span className="eb-file-full-hint">Esc or ✕ saves and closes</span>
        <button type="button" className="eb-btn eb-file-full-close" title="Save and close (Esc)" onClick={close}>
          <Codicon name="close" />
        </button>
      </header>
      {edit.conflict && (
        <div className="eb-banner">
          <span>File changed on disk</span>
          <button type="button" onClick={() => store.getState().reloadFile(nodeId)}>
            Reload
          </button>
          <button type="button" onClick={() => store.getState().overwriteFile(nodeId)}>
            Overwrite
          </button>
        </div>
      )}
      <textarea
        ref={areaRef}
        className="eb-file-full-text"
        value={edit.draft}
        spellCheck={false}
        onChange={(e) => store.getState().setFileDraft(nodeId, e.target.value)}
        onKeyDown={keepNativeUndo}
      />
    </div>,
    document.body,
  );
}
