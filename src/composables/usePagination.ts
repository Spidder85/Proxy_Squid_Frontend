import { computed, ref, watch } from 'vue'
import type { Ref } from 'vue'

export function usePagination<T>(
    items: Ref<readonly T[]>,
    defaultSize = 25,
) {
    const currentPage = ref(1)
    const pageSize = ref(defaultSize)

    const totalPages = computed(() =>
        Math.max(1, Math.ceil(items.value.length / pageSize.value)),
    )

    const startIndex = computed(() =>
        (currentPage.value - 1) * pageSize.value,
    )

    const endIndex = computed(() =>
        Math.min(
            startIndex.value + pageSize.value,
            items.value.length,
        ),
    )

    const paginatedItems = computed(() =>
        items.value.slice(startIndex.value, endIndex.value),
    )

    function firstPage() {
        currentPage.value = 1
    }

    function previousPage() {
        if (currentPage.value > 1) {
            currentPage.value--
        }
    }

    function nextPage() {
        if (currentPage.value < totalPages.value) {
            currentPage.value++
        }
    }

    function lastPage() {
        currentPage.value = totalPages.value
    }

    watch(pageSize, firstPage)

    watch(totalPages, pages => {
        if (currentPage.value > pages) {
            currentPage.value = pages
        }
    })

    return {
        currentPage,
        pageSize,
        totalPages,
        startIndex,
        endIndex,
        paginatedItems,
        firstPage,
        previousPage,
        nextPage,
        lastPage,
    }
}