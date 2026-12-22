export const poolAll = async <T, R>(
    items: readonly T[],
    limit: number,
    worker: (item: T) => Promise<R>
): Promise<R[]> => {
    const results = new Array<R>(items.length);
    let cursor = 0;

    const run = async () => {
        while (cursor < items.length) {
            const index = cursor;
            cursor += 1;
            results[index] = await worker(items[index]);
        }
    };

    await Promise.all(
        Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, run)
    );

    return results;
};
