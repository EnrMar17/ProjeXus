"use client";

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {jwtDecode} from "jwt-decode";

interface Props {
    children: React.ReactNode;
    allowedRoles: string[];
}

export default function AuthGuard({children, allowedRoles}: Props) {
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            router.push("/login");
            return;
        }

        try {
            const decoded: any = jwtDecode(token);
            const userRole = decoded.rol;

            if (!allowedRoles.includes(userRole)) {
                router.push("/no-autorizado"); // Puedes crear una vista para esto
            }
        } catch (err) {
            router.push("/login");
        }
    }, []);

    return <>{children}</>;
}
