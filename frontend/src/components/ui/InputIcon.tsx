import React from "react";

export type InputIconProps = {
    icon: React.ReactNode;
    placeholder: string;
    value: string;
    onChange?: (value: string) => void;
    readOnly?: boolean;
};

export default function InputIcon({icon, placeholder, value, onChange, readOnly = false}: InputIconProps) {
    console.log("Render InputIcon");
    return (
        <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>
            <input
                type="text"
                placeholder={placeholder}
                className={`w-full pl-11 pr-4 py-3 border ${
                    readOnly ? "bg-gray-100" : "bg-white"
                } border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FA2D4]`}
                value={value ?? ""}
                onChange={(e) => {
                    if (onChange && !readOnly) {
                        onChange(e.target.value);
                    }
                }}
                readOnly={readOnly}
            />
        </div>
    );
}
