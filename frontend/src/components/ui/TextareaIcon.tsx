import React from "react";

type TextareaIconProps = {
    icon: React.ReactNode;
    placeholder: string;
    value: string;
    onChange?: (value: string) => void;
    readOnly?: boolean;
};

export default function TextareaIcon({
    icon,
    placeholder,
    value,
    onChange,
    readOnly = false,
}: TextareaIconProps) {
    return (
        <div className="relative">
            <div className="absolute left-3 top-3.5 text-gray-400">{icon}</div>
            <textarea
                placeholder={placeholder}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg h-32 focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]"
                value={value || ""}
                onChange={(e) => {
                    if (onChange && !readOnly) onChange(e.target.value);
                }}
                readOnly={readOnly}
            />
        </div>
    );
}
