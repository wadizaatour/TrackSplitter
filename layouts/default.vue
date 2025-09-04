<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navigation -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <div class="flex items-center">
            <NuxtLink to="/" class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.369 4.369 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"/>
                </svg>
              </div>
              <span class="text-xl font-bold text-gray-900">TrackSplitter</span>
            </NuxtLink>
          </div>

          <!-- Navigation Links -->
          <div class="hidden md:flex items-center space-x-8">
            <NuxtLink 
              to="/" 
              class="text-gray-600 hover:text-blue-600 transition-colors duration-200 font-medium"
              :class="{ 'text-blue-600': route.path === '/' }"
            >
              Home
            </NuxtLink>
            <NuxtLink 
              to="/splitter" 
              class="text-gray-600 hover:text-blue-600 transition-colors duration-200 font-medium"
              :class="{ 'text-blue-600': route.path === '/splitter' }"
            >
              Track Splitter
            </NuxtLink>
          </div>

          <!-- Mobile menu button -->
          <div class="md:hidden">
            <button
              @click="toggleMobileMenu"
              class="p-2 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset rounded-md"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Mobile Navigation -->
        <div v-if="showMobileMenu" class="md:hidden border-t border-gray-200 py-4">
          <div class="space-y-2">
            <NuxtLink 
              to="/" 
              class="block px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors duration-200 font-medium"
              :class="{ 'text-blue-600': route.path === '/' }"
              @click="showMobileMenu = false"
            >
              Home
            </NuxtLink>
            <NuxtLink 
              to="/splitter" 
              class="block px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors duration-200 font-medium"
              :class="{ 'text-blue-600': route.path === '/splitter' }"
              @click="showMobileMenu = false"
            >
              Track Splitter
            </NuxtLink>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="text-center">
          <p class="text-gray-600">
            &copy; 2025 TrackSplitter. Built with Nuxt 3 and Tailwind CSS.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const showMobileMenu = ref(false)
const route = useRoute()

const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}
</script>
