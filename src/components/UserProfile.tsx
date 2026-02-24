import React from 'react';
import { formatDate } from '../utils/dateUtils';
import api from '../api/client';

export const UserProfile = ({ user }) => {
    return (
        <div>
            <h1>{user.name}</h1>
            <p>Joined: {formatDate(user.date)}</p>
        </div>
    );
};
