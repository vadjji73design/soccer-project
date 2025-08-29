<template>
  <v-container fluid class="app-content-wrapper">
    <v-row justify="center" class="search-widget-row">
      <v-col cols="12" md="6">
        <v-card class="search-widget pa-2 rounded-xl" flat>
          <v-text-field
            v-model="searchCriterion"
            label="Найти команду по названию..."
            variant="solo"
            flat
            clearable
            hide-details
            prepend-inner-icon="mdi-magnify"
            @update:modelValue="handleSearchChange"
          />
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="isFetching" class="mt-8 justify-center">
      <v-col cols="12" class="d-flex justify-center">
        <v-skeleton-loader
          class="loading-indicator"
          type="card-avatar, heading, list-item-three-line"
          :loading="true"
        />
      </v-col>
    </v-row>

    <v-row v-else-if="filteredDataset.length === 0" class="mt-8 justify-center">
      <v-col cols="12" md="8">
        <v-card class="no-results-message pa-6 text-center" flat>
          <v-card-title class="text-h6">
            <v-icon color="info" class="mr-2">mdi-information-outline</v-icon>
            {{ searchCriterion ? 'По вашему запросу ничего не найдено' : 'Данные отсутствуют' }}
          </v-card-title>
        </v-card>
      </v-col>
    </v-row>

    <template v-else>
      <v-row class="content-grid-styled mt-8">
        <v-col
          v-for="item in paginatedDataset"
          :key="item.id"
          cols="12"
          lg="3"
          md="4"
          sm="6"
        >
          <Card
            :ident="item.id"
            :logo="item.crest"
            :category="item.website"
            :label="item.name"
            @activate-item="navigate"
          />
        </v-col>
      </v-row>

      <v-row v-if="filteredDataset.length > pageSize" class="mt-8">
        <v-col cols="12" class="d-flex justify-center">
          <v-pagination
            v-model="currentPage"
            :length="totalPages"
            :total-visible="7"
            rounded="circle"
          />
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api'
import Card from '@/components/Profile.vue'

const navigation = useRouter()

const currentPage = ref(1)
const pageSize = 50
const dataset = ref([])
const searchCriterion = ref('')
const isFetching = ref(false)

const totalPages = computed(() => {
  return Math.ceil(filteredDataset.value.length / pageSize)
})

const paginatedDataset = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return filteredDataset.value.slice(start, end)
})

const filteredDataset = computed(() => {
  if (!searchCriterion.value) return dataset.value
  const query = searchCriterion.value.toLowerCase()
  return dataset.value.filter((item) => item.name.toLowerCase().includes(query))
})

const handleSearchChange = () => {
  currentPage.value = 1
}

const fetchData = async () => {
  isFetching.value = true
  try {
    const response = await api.get('api/v4/teams')
    dataset.value = response.data.teams
  } catch (error) {
    console.error('Ошибка при загрузке данных:', error)
  } finally {
    isFetching.value = false
  }
}

const navigate = (payload) => {
  navigation.push(`/team/?id=${payload.ident}`)
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.app-content-wrapper {
  padding: 32px;
  background-color: #f8f9fa; 
}

.search-widget-row {
  margin-bottom: 32px;
}

.search-widget {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.loading-indicator {
  max-width: 600px;
}

.no-results-message {
  border: 1px dashed #e0e0e0;
  background-color: #fefefe;
  color: #555;
}

.content-grid-styled {
  justify-content: center;
}
</style>