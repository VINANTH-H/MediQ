import Conversation from '../models/Conversation.js';

const getOrCreateConversation = async (conversationId, userId, messageText = '') => {
    if (conversationId) {
        const conv = await Conversation.findOne({ _id: conversationId, userId });
        if (conv) return conv;
    }

    // Auto-generate a readable title from the first message
    let title = 'New Consultation';
    if (messageText && typeof messageText === 'string') {
        const cleanText = messageText.trim();
        if (cleanText.length > 0) {
            title = cleanText.length > 35 ? cleanText.substring(0, 35) + '...' : cleanText;
        }
    }

    return await Conversation.create({
        userId,
        title,
        messages: []
    });
};

const getUserConversations = async (userId) => {
    return await Conversation.find({ userId })
        .select('_id title status slots updatedAt createdAt')
        .sort({ updatedAt: -1 })
        .lean();
};

const getConversationById = async (conversationId, userId) => {
    return await Conversation.findOne({ _id: conversationId, userId });
};

const deleteConversation = async (conversationId, userId) => {
    return await Conversation.findOneAndDelete({ _id: conversationId, userId });
};

export {
    getOrCreateConversation,
    getUserConversations,
    getConversationById,
    deleteConversation
};
