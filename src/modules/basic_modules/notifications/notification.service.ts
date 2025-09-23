/* eslint-disable @typescript-eslint/no-explicit-any */
import { role } from "../../../utils/role";
import { getSocketIO } from "../../../utils/socket";
import { TNotification } from "./notification.interface";
import { NotificationModel } from "./notification.model";

const createNotificationDB = async (payload: TNotification) => {
    try {
        const createNotification: TNotification = await NotificationModel.create(payload);

        if (createNotification) {
            console.log(`Notification log: ${createNotification}`);
            const io = getSocketIO();

            // Emit notification to super_admin
            io.emit(`notification+${role.super_admin}`, createNotification);

            // Emit notification to each target_id if it's an array
            if (Array.isArray(createNotification.target_id) && createNotification.target_id.length > 0) {
                createNotification.target_id.forEach(targetId => {
                    io.emit(`notification+${targetId}`, createNotification);
                });
            }

            return createNotification;
        } else {
            throw new Error("Failed to create notification");
        }
    } catch (error: any) {
        console.error("Error creating notification:", error);
        return `Error: ${error.message}`;
    }
};


export const notifucationService = {
    createNotificationDB
}