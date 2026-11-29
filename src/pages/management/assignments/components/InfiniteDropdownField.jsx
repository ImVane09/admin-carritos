import { useEffect, useRef } from "react";
import { Dropdown } from "primereact/dropdown";

/**
 * Detecta cuándo el último elemento de un desplegable es visible para disparar la carga incremental.
 * Se define en el ámbito del módulo para evitar su recreación y reconexión en cada render.
 */
function ObserverItem({ onVisible }) {
  const containerElementReference = useRef(null);

  useEffect(() => {
    const intersectionObserverInstance = new IntersectionObserver(([intersectionEntry]) => {
      if (intersectionEntry.isIntersecting) {
        onVisible();
      }
    });

    if (containerElementReference.current) {
      intersectionObserverInstance.observe(containerElementReference.current);
    }

    return () => {
      intersectionObserverInstance.disconnect();
    };
  }, [onVisible]);

  return (
    <div
      ref={containerElementReference}
      style={{ padding: "0.5rem", textAlign: "center", color: "var(--text-secondary)" }}
    >
      <i className="pi pi-spin pi-spinner" style={{ marginRight: "0.5rem" }} />
      Cargando más...
    </div>
  );
}

export default function InfiniteDropdownField({
  id,
  label,
  dropdown,
  value,
  onChange,
  selectedRecord,
  renderOption,
  optionLabel,
  placeholder,
  disabled = false,
}) {
  const renderItem = (option) => {
    if (!option) return null;
    if (option.isLoader) return <ObserverItem onVisible={dropdown.loadNextPage} />;
    return <div>{renderOption(option)}</div>;
  };

  const renderValue = (option, props) => {
    if (option && !option.isLoader) return <div>{renderOption(option)}</div>;
    if (selectedRecord) return <div>{renderOption(selectedRecord)}</div>;
    return <span>{props.placeholder}</span>;
  };

  return (
    <div className="col-12 mb-3">
      <div className="flex flex-column gap-2">
        <label htmlFor={id} className="font-bold">{label}</label>
        <Dropdown
          id={id}
          value={value}
          options={dropdown.options}
          onChange={(changeEvent) => onChange(changeEvent.value)}
          optionLabel={optionLabel}
          optionValue="id"
          placeholder={placeholder}
          disabled={disabled}
          onShow={dropdown.loadFirstPageOnce}
          itemTemplate={renderItem}
          valueTemplate={renderValue}
        />
      </div>
    </div>
  );
}
