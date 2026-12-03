import { ref } from 'vue'

export const selectedDate = ref(new Date().toISOString().slice(0, 10))
