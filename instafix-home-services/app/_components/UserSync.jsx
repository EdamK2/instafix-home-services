'use client'
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import GlobalApi from '@/app/_services/GlobalApi';

export default function UserSync() {
    const { user, isLoaded } = useUser();

    useEffect(() => {
        const syncUser = async () => {
            if (isLoaded && user) {
                try {
                    // Identity is resolved on the server from the Clerk session.
                    const result = await GlobalApi.CreateOrUpdateUser();
                    if (!result?.ok) {
                        console.error('User sync failed:', result?.error);
                    }
                } catch (error) {
                    console.error('User sync failed:', error.message);
                }
            }
        };

        if (user) {
            syncUser();
        }
    }, [isLoaded, user]);

    return null;
}