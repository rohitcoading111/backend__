
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function PremiumSelect({
    id,
    options = [],
    value,
    onChange,
    placeholder = "Choose an option",
    disabled = false,
}) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);

    const selected = options.find(
        (option) => option.value === value
    );

    // Close dropdown on outside click
    useEffect(() => {
        function handleClick(event) {
            if (
                rootRef.current &&
                !rootRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
        };
    }, []);

    const handleSelect = (option) => {
        onChange(option.value);
        setOpen(false);
    };

    return (
        <div ref={rootRef} className="relative">

            {/* Dropdown Button */}
            <button
                id={id}
                type="button"
                disabled={disabled}
                onClick={() => setOpen(!open)}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white"
            >
                <span className={selected ? "text-white" : "text-white/40"}>
                    {selected ? selected.label : placeholder}
                </span>

                <ChevronDown
                    size={18}
                    className={open ? "rotate-180" : ""}
                />
            </button>

            {/* Dropdown Options */}
            {open && (
                <ul className="absolute left-0 right-0 z-20 mt-2 max-h-64 overflow-y-auto rounded-xl border border-white/15 bg-black p-2">

                    {options.length === 0 ? (
                        <li className="p-3 text-center text-sm text-white/40">
                            Nothing to choose from
                        </li>
                    ) : (
                        options.map((option) => (
                            <li
                                key={option.value}
                                onClick={() => handleSelect(option)}
                                className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white"
                            >
                                <span>{option.label}</span>

                                {selected?.value === option.value && (
                                    <Check size={16} />
                                )}
                            </li>
                        ))
                    )}

                </ul>
            )}

        </div>
    );
}
