import { formatDateString, formatDuration } from './dateUtils';

/**
 * Formats puzzle results for sharing
 */
export const formatShareText = (
    dateString: string,
    timeElapsed: number,
    streak: number
): string => {
    const formattedDate = formatDateString(dateString);

    return `🔍 Sleuthwork Daily Case cracked!\n` +
        `📅 ${formattedDate}\n` +
        `⏱️ Time: ${formatDuration(timeElapsed)}\n` +
        `🔥 Streak: ${streak} ${streak === 1 ? 'day' : 'days'}\n\n` +
        `Solve yours at: ${window.location.origin}/daily`;
};

/**
 * Copies text to clipboard
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        }

        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return successful;
    } catch (err) {
        console.error('Failed to copy text: ', err);
        return false;
    }
};
